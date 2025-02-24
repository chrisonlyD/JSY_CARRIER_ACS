<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px" @submit.native.prevent>
      <el-form-item label="组件名称/NO" prop="templateTitle" label-width="100px">
        <el-input v-model="queryParams.templateTitle"
            placeholder="请输入组件名称/NO"
            clearable
            @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
                   v-hasPermi="['packing:packingFinished:query']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete1"
          v-hasPermi="['packing:packingFinished:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
        >导入</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:orderBank:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="finishedList" @selection-change="handleSelectionChange" :row-key="getrowkeys1"  ref="table1">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" ></el-table-column>
      <el-table-column label="组件NO" align="center" prop="templateCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.templateCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="组件名称" align="left" prop="templateTitle" min-width="250px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.templateTitle }}</a>
        </template>
      </el-table-column>
      <el-table-column label="组件描述" align="center" prop="templateDesc" min-width="150px"/>
      <!-- <el-table-column label="描述" align="center" prop="finishedDesc" width="220"/> -->
      <!-- <el-table-column label="制单人" align="center" prop="createBy" width="100"/> -->
      <el-table-column label="创建时间" align="center" prop="createTime" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getList" />
    <!-- 添加或修改包材成品对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancel" @submit.native.prevent >
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成配套方案</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
                     @click="handleDelete()">删除</el-button>
          <!-- <el-button type="primary" icon="el-icon-printer" size="mini" disabled key="a">打印</el-button>
          <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="组件NO" prop="templateCode" >
              <el-select v-model="form.templateCode" clearable placeholder="请输入物料组件NO" filterable  @change="getMaterialAndpricesList($event)" :disabled="dis"
                         style="width:100%">
                <el-option v-for="(item) in assemblyList" :label="item.packingMaterialAssemblyCode" :key="item.packingMaterialAssemblyCode" :value="item.packingMaterialAssemblyCode"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件名称" prop="templateTitle">
              <el-input v-model="form.templateTitle" disabled placeholder="请选择组件NO" style="width:100%"  />
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="组件描述" prop="templateDesc">
              <el-input v-model="form.templateDesc" placeholder="请输入组件描述" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="margin-bottom: 10px;">
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
                       @click="handleAddAssembly">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
                       :disabled="multiple2">删除物料</el-button>
            <!-- <el-divider style="margin: 0px;"></el-divider> -->
          </el-col>
        </el-row>
        <el-table border :data="form.addAssemblyList" v-loading="loadingDetail" height="300" @selection-change="handAssembly2">
          <el-table-column type="selection" label="序号" width="60" align="center" />
          <el-table-column label="行号别名" align="center" key="rowName" prop="rowName" :show-overflow-tooltip="true" width="100px" >
            <template slot-scope="scope">
              <el-input   v-model="scope.row.rowName" type="text" size="small" maxLength = "10" placeholder="请输入行号别名" required  />
            </template>
          </el-table-column>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" width="180px" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="180px"/>
          <el-table-column label="物料规格" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" width="200" />
          <el-table-column label="配套数量" align="center" key="materialNum" prop="materialNum" :show-overflow-tooltip="true" width="140" >
            <template slot-scope="scope">
              <el-input   v-model="scope.row.materialNum" type="text" size="small" maxLength = "10"
                          oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入配套数量" required  />
            </template>
          </el-table-column>
          <!-- <el-table-column label="单位名称" align="center" key="unit" prop="unit"
            :show-overflow-tooltip="true" width="100" />
          <el-table-column label="创建人" align="center" key="createBy" prop="createBy"
            :show-overflow-tooltip="true" width="82" /> -->
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleAssembly" :visible.sync="openAssembly" width="60%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancelAssembly" @submit.native.prevent>
      <el-form :model="queryParamsAssembly" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormAssembly" size="mini" icon="el-icon-circle-check"
                     :disabled="multiple1">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料NO" prop="materialCode" label-width="80px">
          <el-input v-model="queryParamsAssembly.materialCode" placeholder="请输入物料NO" clearable
                    @keyup.enter.native="handleQueryAssembly" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryAssembly">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryAssembly">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="addAssemblyList1" v-loading="loadingTable" height="500" @selection-change="handAssembly" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="60" align="center" :reserve-selection="true"/>
        <el-table-column label="行号别名" align="center" key="rowName" prop="rowName"
                         :show-overflow-tooltip="true" width="140" >
          <template v-slot="scope">
            <el-input   v-model="scope.row.rowName" type="text" size="small" maxLength = "10"  placeholder="请输入行号别名" required  />
          </template>
        </el-table-column>
        <el-table-column label="物料NO" align="center" key="materialCode"
                         prop="materialCode" :show-overflow-tooltip="true" width="180px" />
        <el-table-column label="物料名称" align="center" key="materialName"
                         prop="materialName" :show-overflow-tooltip="true" min-width="250px"/>
        <el-table-column label="物料规格" align="center" key="materialSpecification" prop="materialSpecification"
                         :show-overflow-tooltip="true" width="210" />
        <el-table-column label="配套数量" align="center" key="materialNum" prop="materialNum"
                         :show-overflow-tooltip="true" width="140" >
          <template slot-scope="scope">
            <el-input   v-model="scope.row.materialNum" type="text" size="small" maxLength = "10"
                        oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入数量" required  />
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="totalAssembly > 0" :total="totalAssembly" :page.sync="queryParamsAssembly.pageNum"
                  :limit.sync="queryParamsAssembly.pageSize" @pagination="getpage" />
    </el-dialog>
    <!-- 客户导入框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
                 :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
                 :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" checked onclick="return false"  /> 是否更新已经存在的配套数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
                   @click="importTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="uploadOpen">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listAssembly1} from "@/api/system/packing/assembly";
import {listMaterial,materialList} from "@/api/system/material";
import {selectAllByTemplateCode,addTbGroupTemplate,deleteTbGroupTemplate,selectById,updateTbGroupTemplate} from "@/api/system/groupTemplate"
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { getToken } from "@/utils/auth";
export default {
  name: "GroupTemplate",
  data() {
    return {
      assemblyList:[],
      pagelist:[],
      dis:false,
      addAssemblyList1:[],
      addAssemblyList:[],
      addFlag: false,
      showFlag: false,
      disabled: false,
      dateRange: [],
      currentDataId: null,
      // 遮罩层
      loading: true,
      loadingDetail: true,
      loadingTable: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple1: true,
      // 非多个禁用
      multiple2: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      totalAssembly:0,
      // 是否显示新增页面添加包材弹出层
      openAssembly: false,
      // 新增页面添加包材弹出层标题
      titleAssembly: "",
      // 包材成品表格数据
      finishedList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        //   dateRange: [],
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,
        templateDesc: null,
        finishedDesc: null,
        status: null,
        companyId: null
      },
      //新增页面添加组件弹出框参数
      
      queryParamsAssembly:{
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        materialName: null,
      },
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 0,
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/sys/tbGroupTemplate/importData"
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        templateCode: [
          { required: true, message: "组件NO不能为空", trigger: "blur" }
        ],
        // templateDesc: [
        //   { required: true, message: "物料模块描述不能为空描述不能为空", trigger: "blur" }
        // ],
      }
    };
  },
  created() {
    this.getList();
    // this.getlistAssembly();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    getrowkeys1(row) {
      return row.id
    },
    /** 查询包材成品列表 */
    getList() {
      this.loading = true;
      selectAllByTemplateCode(this.queryParams).then(response => {
        this.finishedList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    cancelAssembly() {
      this.openAssembly = false;
      this.queryParamsAssembly.materialCode = "";
      this.queryParamsAssembly.pageNum = 1;

    },
    // 表单重置
    reset() {
      this.form = {
        templateCode:null,
        id: null,
        templateTitle: null,
        templateDesc: null,
        finishedDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        addAssemblyList:[],
        multipleSelection:[],
        multipleSelection2:[]
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.dis = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "添加配套组件";
      this.form.createTime = this.getNowTime();
      this.loadingDetail = true;
      this.loadingDetail = false;
      if(this.assemblyList == null || this.assemblyList.length === 0){
        this.getlistAssembly();
      }
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dis = true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id
      this.currentDataId = id;
      selectById(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改配套方案";
        this.form.createTime = this.getNowTime();
        this.loadingDetail = true;
        this.form.addAssemblyList = response.data.tbMaterialVos;
        this.loadingDetail = false;
      });
    },

    //新增页面添加包材操作按钮
    handleAddAssembly() {
      this.openAssembly = true;
      this.titleAssembly = "添加物料信息";
      this.handleSelectionChangeAssembly();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    // 查询新增页面添加包材按钮表格中的数据
    handleSelectionChangeAssembly() {
      var ids = [];
      for (var i = 0; i < this.form.addAssemblyList.length; i++) {
        ids.push(this.form.addAssemblyList[i].id)
      }
      this.queryParamsAssembly.ids = ids + '';
      this.queryParamsAssembly.templateCode = this.form.templateCode
      this.loadingTable = true;
      materialList(this.queryParamsAssembly).then(response => {
        this.addAssemblyList1 = response.rows;
        this.totalAssembly = response.total;
        this.loadingTable = false;

      });
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryAssembly() {
      this.queryParamsAssembly.pageNum = 1;
      this.handleSelectionChangeAssembly();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryAssembly() {
      this.queryParamsAssembly.materialCode = "";
      this.handleQueryAssembly();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handAssembly(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    //新增页面表格数据多选框内容
    handAssembly2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormAssembly() {
      for(var i = 0; i<this.form.multipleSelection.length;i++){
        this.form.addAssemblyList.push(this.form.multipleSelection[i]);
      }
      // this.$modal.msgSuccess("添加物料成功");
      this.queryParamsAssembly.materialCode = "";
      this.queryParamsAssembly.pageNum = 1;
      this.form.multipleSelection=[];
      this.openAssembly= false;

    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.addAssemblyList.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("操作成功");
      this.form.addAssemblyList = newArr;
      this.loadingDetail = false;
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.form.addAssemblyList.length == 0) {
        this.$modal.msgError("请添加物料信息");
        return false;
      }
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            if(this.validateTableData2()){
              return;
            }
            updateTbGroupTemplate(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          } else {
            if(this.validateTableData2()){
              return;
            }
            addTbGroupTemplate(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete1(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return deleteTbGroupTemplate(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(() => {});
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认').then(function () {
        return deleteTbGroupTemplate(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.cancel();
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/sys/tbGroupTemplate/export', {
        ...this.queryParams
      }, `载具配套方案_${new Date().getTime()}.xlsx`)
    },
    //获取当前时间
    getNowTime() {
      var date = new Date();
      //年 getFullYear()：四位数字返回年份
      var year = date.getFullYear();  //getFullYear()代替getYear()
      //月 getMonth()：0 ~ 11
      var month = date.getMonth() + 1;
      //日 getDate()：(1 ~ 31)
      var day = date.getDate();
      //时 getHours()：(0 ~ 23)
      var hour = date.getHours();
      //分 getMinutes()： (0 ~ 59)
      var minute = date.getMinutes();
      //秒 getSeconds()：(0 ~ 59)
      var second = date.getSeconds();

      var time = year + '-' + this.addZero(month) + '-' + this.addZero(day) + ' ' + this.addZero(hour) + ':' + this.addZero(minute) + ':' + this.addZero(second);
      return time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    },

    /** 下载模板操作 */
    importTemplate() {
      this.download("/system/sys/tbGroupTemplate/importTemplate", {
      }, `载具配套数据_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },
    //取消清除文件
    uploadOpen(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    },

    /** 记录分页之前的数据 */
    getpage(){
      if(this.pagelist.length===0){
        this.pagelist=this.addAssemblyList1
      }else {
        this.addAssemblyList1.forEach(item=>{
          let num = 0
          this.pagelist.some(val =>{
            num++
            if(val.id===item.id){
              val=item
            }else if(num===this.pagelist.length){
              this.pagelist.push(Object.assign({},item))
            }
          })
        })
      }
      var ids = [];
      for (var i = 0; i < this.form.addAssemblyList.length; i++) {
        ids.push(this.form.addAssemblyList[i].id)
      }
      this.queryParamsAssembly.ids = ids + '';
      this.loadingTable = true;
      materialList(this.queryParamsAssembly).then(response => {
        this.addAssemblyList1 = response.rows;
        this.totalAssembly = response.total;
        this.loadingTable = false;
        for(let c =0 ;c<this.addAssemblyList1.length;c++){
          for(let d =0 ;d<this.pagelist.length;d++){
            if(this.addAssemblyList1[c].id===this.pagelist[d].id){
              this.addAssemblyList1[c]=this.pagelist[d]
            }
          }
        }
      });
    },
    /** 查询包材组件基础数据列表 */
    getlistAssembly() {
      listAssembly1().then(response => {
        this.assemblyList = response.rows;
      });
    },
    getMaterialAndpricesList(row){
      for(let i=0;i<this.assemblyList.length;i++){
        if(row==this.assemblyList[i].packingMaterialAssemblyCode){
          this.form.templateTitle=this.assemblyList[i].packingMaterialAssemblyName;
        }
      }
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "载具数据配套导入";
      this.upload.open = true;
    }

  }
};

</script>
