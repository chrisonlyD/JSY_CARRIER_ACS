<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
<!--
      <el-form-item label="物料类型" prop="materialType">
        <el-select
          v-model="queryParams.materialType"
          placeholder="物料类型"
          clearable
          style="width: 240px"
        >
          <el-option
            v-for="dict in dict.type.tb_material_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->
      <el-form-item label="物料NO" prop="materialCode">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="有码/无码" prop="isCode">
        <el-select  style="width: 150px"
          v-model="queryParams.isCode"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_material_is_code"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

<!--      <el-form-item label="型号" prop="materialModel">-->
<!--        <el-input-->
<!--          v-model="queryParams.materialModel"-->
<!--          placeholder="请输入型号"-->
<!--          clearable-->
<!--          @keyup.enter.native="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['system:material:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:material:remove']"
          :loading="saveLoading"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:material:export']"
        >导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
        >导入</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="materialList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table" >
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="物料类型" align="center" prop="materialType" min-width="100px"></el-table-column>
      <!-- <el-table-column label="物料图片" align="center" prop="materialImgurl" width="120px" >
        <template slot-scope="scope">
          <el-image
            style="width: 100px; height: 80px"
            :src="scope.row.materialImgurl"
            >
          </el-image>
        </template>
      </el-table-column> -->
      <el-table-column label="物料NO" align="center" prop="materialCode" width="150px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.materialCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="物料名称" align="center" prop="materialName" min-width="250px"></el-table-column>

      <el-table-column label="规格" align="center" prop="materialSpecification" width="180px"/>
      <!-- <el-table-column label="长" align="center" prop="materialLength" width="80px"/>
      <el-table-column label="宽" align="center" prop="materialWidth" width="80px"/>
      <el-table-column label="高" align="center" prop="materialHeight" width="80px"/>-->
      <el-table-column label="有码/无码" align="center" prop="isCode" min-width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_material_is_code" :value="scope.row.isCode"/>
        </template>
      </el-table-column>
      <el-table-column label="是否免检" align="center" prop="inspect" :formatter="inspectfun" width="80px"/>
      <!-- <el-table-column label="安全下限" align="center" prop="safetyLower" width="100px"/>
      <el-table-column label="安全上限" align="center" prop="safetyUpper" width="100px"/> -->
      <!-- <el-table-column label="状态" align="center" prop="status" /> -->
      <el-table-column label="状态" align="center" prop="status"  width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark"  width="100px" show-overflow-tooltip/>
    </el-table>
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改material对话框 -->
      <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px"  style="margin-top: 2vh">
        <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm"
                     v-hasPermi="['system:material:add']" :loading="saveLoading">
            确定新增
          </el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm"
                     v-hasPermi="['system:material:edit']" :loading="saveLoading">
            保存修改
          </el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete1()"
                     v-hasPermi="['system:material:remove']" :loading="saveLoading">
            删除
          </el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="物料类型" prop="materialType" label-width="120px">
              <treeselect v-model="form.materialType" :options="bomOptions" :normalizer="normalizer" placeholder="选择上级节点" style="width: 240px">
              </treeselect>
            </el-form-item>
        </el-col>
        <el-col :span="12">
        <el-form-item label="物料NO" prop="materialCode" label-width="120px">
          <el-input v-model="form.materialCode" placeholder="请输入物料NO"  style="width: 240px" :disabled="dis"/>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">
        <el-form-item label="物料名称" prop="materialName" label-width="120px">
          <el-input v-model="form.materialName" placeholder="请输入物料名称"  style="width: 240px" maxlength="50" show-word-limit/>
        </el-form-item>
        </el-col>
        <el-col :span="12">
        <el-form-item label="规格" prop="materialSpecification" label-width="120px">
          <el-input v-model="form.materialSpecification" placeholder="请输入规格" style="width: 240px"/>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">
        <el-form-item label="型号" prop="materialModel" label-width="120px">
          <el-input v-model="form.materialModel" placeholder="请输入型号"  style="width: 240px"  />
        </el-form-item>
        </el-col>
        <el-col :span="12">

        <el-form-item label="图片地址" prop="materialImgurl"  align="center" label-width="120px" >
          <el-upload
            :action="imgUpload.url"
            :headers="imgUpload.headers"
            :multiple="multipleFlag"
            list-type="picture-card"
            :limit="limit"
            :on-remove="removeImg"
            :on-exceed="handleExceed"
            :on-success="handlePictureSuccess"
            :before-upload="beforeAvatarUpload"
            :on-preview="handlePictureCardPreview"
            :file-list="fileList"
          >
            <i class="el-icon-plus" style="width:80px;height:60px;"></i>
          </el-upload>
          <el-dialog :visible.sync="dialogVisible">
            <img width="100%" v-if="imageUrl" :src="imageUrl" alt="">
          </el-dialog>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">

        <el-form-item label="长" prop="materialLength" label-width="120px">
          <el-input v-model="form.materialLength" placeholder="请输入长" type="number" style="width: 240px"
           oninput="value=value.replace(/\D/g, '')" />
        </el-form-item>
        </el-col>
        <el-col :span="12">
        <el-form-item label="宽" prop="materialWidth" label-width="120px">
          <el-input v-model="form.materialWidth" placeholder="请输入宽" type="number" style="width: 240px" oninput="value=value.replace(/\D/g, '')"/>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">
        <el-form-item label="高" prop="materialHeight" label-width="120px">
          <el-input v-model="form.materialHeight" placeholder="请输入高" type="number" style="width: 240px" oninput="value=value.replace(/\D/g, '')"/>
        </el-form-item>
        </el-col>
        <el-col :span="12">

        <el-form-item label="状态" label-width="120px">
          <el-radio-group v-model="form.status" style="width: 240px">
            <el-radio
              v-for="dict in dict.type.sys_normal_disable"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">
        <el-form-item label="单位" prop="unit" label-width="120px">
          <el-input v-model="form.unit" placeholder="请输入单位" style="width: 240px" />
        </el-form-item>
        </el-col>
        <el-col :span="12">

        <el-form-item label="是否免检"  label-width="120px">
          <template>
            <el-radio v-model="form.inspect" label="0">是</el-radio>
            <el-radio v-model="form.inspect" label="1">否</el-radio>
          </template>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">


        <el-form-item label="安全下限" prop="safetyLower" label-width="120px">
          <el-input v-model="form.safetyLower" placeholder="请输入安全下限" type="number" style="width: 240px"/>
        </el-form-item>
        </el-col>
        <el-col :span="12">
        <el-form-item label="安全上限" prop="safetyUpper" label-width="120px">
          <el-input v-model="form.safetyUpper" placeholder="请输入安全上限" type="number" style="width: 240px"/>
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">
        <el-form-item label="备注" prop="remark" label-width="120px">
          <el-input v-model="form.remark"  placeholder="请输入内容"  style="width: 240px"/>
        </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有码/无码" label-width="120px">
          <el-radio-group v-model="form.isCode" style="width: 240px">
            <el-radio
              v-for="dict in dict.type.tb_material_is_code"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        </el-col>
        </el-row>
      </el-form>
    </el-dialog>
    <!-- 物料导入框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" /> 是否更新已经存在的客户数据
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
import {listMaterial, getMaterial, delMaterial, addMaterial, updateMaterial, syncMaterial} from "@/api/system/material";
import { listCategory } from "@/api/system/category";
import { getToken } from "@/utils/auth";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import Treeselect from "@riophae/vue-treeselect";
export default {
  name: "Material",
  dicts: ['sys_normal_disable','tb_material_type','tb_material_is_code','tb_material_is_code'],
  components: { Treeselect },
  data() {
    return {
      // 添加、修改、删除按钮loading
      saveLoading: false,
      // 部门树选项
      bomOptions: [],
      multipleFlag: false,
      dis:false,
      currentDataId:null,
      deleteFlag:false,
      addFlag:false,
      showFlag: false,
      // 遮罩层
      loading: true,
      // 同步按钮loading
      syncLoading: false,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // material表格数据
      materialList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //---------------------------------图片上传参数定义
      pjtUrl: process.env.VUE_APP_BASE_API,
      // 图片数量限制
      limit: 1,
      //页面上存的暂时图片地址List
      fileList: [{url: ""}],
      //图片地址
      imageUrl: "",
      dialogVisible: false,
      imgUpload: {
        // 设置上传的请求头部
        headers: {
          Authorization: "Bearer " + getToken()
        },
        // 图片上传的方法地址:
        url: process.env.VUE_APP_BASE_API + "/file/upload",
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
        url: process.env.VUE_APP_BASE_API + "/system/sys/material/importData"
      },

      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialType: null,
        materialCode: null,
        materialName: null,
        materialSpecification: null,
        materialModel: null,
        materialImgurl: null,
        materialLength: null,
        materialWidth: null,
        materialHeight: null,
        materialAppend1: null,
        materialAppend2: null,
        materialAppend3: null,
        materialAppend4: null,
        materialAppend5: null,
        materialAppend6: null,
        materialAppend7: null,
        materialAppend8: null,
        materialAppend9: null,
        materialAppend10: null,
        isCode:null,
        unit: null,
        inspect: null,
        safetyLower: null,
        safetyUpper: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {},
      // 表单校验
       // 表单校验
       rules: {
        // materialType materialCode materialName materialSpecification  materialLength  materialWidth  materialHeight
        materialType: [
          { required: true, message: "请选择物料类型", trigger: "blur" }
        ],
        materialCode: [
          { required: true, message: "请输入物料编码", trigger: "blur" }
        ],
        materialName: [
          { required: true, message: "请输入物料名称", trigger: "blur" }
        ],
        materialSpecification: [
          { required: true, message: "请输入规格", trigger: "blur" }
        ],
        materialLength: [
          { required: true, message: "请输入物料的长", trigger: "blur" }
        ],
        materialWidth: [
          { required: true, message: "请输入物料的宽", trigger: "blur" }
        ],
        materialHeight: [
          { required: true, message: "请输入物料的高", trigger: "blur" }
        ]
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },

    /** 查询菜单下拉树结构 */
    getTreeselect() {
        listCategory().then(response => {
          for(let i = 0; response.rows.length > i ; i++ ){
              response.rows[i].materialName = response.rows[i].materialName ;
          }
          this.bomOptions = [];
          let bomList = { id: 0, parentId: null, materialName: 'ROOT', children: [] };
          let whTree = this.handleTree(response.rows, "id");
          bomList.children = whTree;
          this.bomOptions.push(bomList);
      });
    },

    /** 转换仓库数据结构 */
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.materialName,
        children: node.children
      };
    },
    /** 查询material列表 */
    getList() {
      this.loading = true;
      listMaterial(this.queryParams).then(response => {
        this.materialList = response.rows;
        if (this.materialList!=null){
          for (let i = 0; i < this.materialList.length; i++) {
            this.materialList[i].materialImgurl = process.env.VUE_APP_BASE_API+'/file'+response.rows[i].materialImgurl
          }
        }

        this.total = response.total;
        this.loading = false;
      });
    },
    inspectfun: function( row, index) {
      if (row.inspect == 1) {
          return "否";
      } else {
          return "是";
      }
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.imageUrl = '';
      this.reset();
      this.bomOptions=[];
    },
    // 表单重置
    reset() {
      // this.fileList = undefined;//加的是这一行
      this.form = {
        id: null,
        materialType: null,
        materialCode: null,
        materialName: null,
        materialSpecification: null,
        materialModel: null,
        materialImgurl: null,
        materialLength: null,
        materialWidth: null,
        materialHeight: null,
        materialAppend1: null,
        materialAppend2: null,
        materialAppend3: null,
        materialAppend4: null,
        materialAppend5: null,
        materialAppend6: null,
        materialAppend7: null,
        materialAppend8: null,
        materialAppend9: null,
        materialAppend10: null,
        unit: null,
        inspect: null,
        safetyLower: null,
        safetyUpper: null,
        status: "0",
        isCode: "1",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.fileList = [];
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.getTreeselect();
      this.dis = false;
      this.deleteFlag = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "添加物料信息";
      this.fileList = [];
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.getTreeselect();
      this.dis = true;
      this.deleteFlag=true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = row.id;
      getMaterial(id).then(response => {

        // let imgURL = "http://localhost"+process.env.VUE_APP_BASE_API + "/file/statics/2023/01/13/花花_20230113110642A044.jpg";
        // this.fileList = [{ url: imgURL}]//加的是这一行  11
        // this.imageUrl = imgURL;
        this.form = response.data;

        if( null != response.data.materialImgurl && "" != response.data.materialImgurl ){
          this.fileList = [{  url:process.env.VUE_APP_BASE_API + response.data.materialImgurl}]//加的是这一行  11
          this.fileList = [{  url:process.env.VUE_APP_BASE_API+'/file'+response.data.materialImgurl}];
        }

        this.open = true;
        this.title = "修改物料信息";
      });
    },
    /** 提交按钮 */
    submitForm() {
      //证明图片是修改了的 且不是删除
      if(this.form.materialImgurl != null && this.form.materialImgurl != this.imageUrl){
        this.form.materialImgurl = this.imageUrl; // 注：重要(用于添加到数据库)，加的是这一行
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            this.saveLoading = true;
            updateMaterial(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
              this.imageUrl = "";
            }).finally(() => {
              this.saveLoading = false;
            });
          } else {
            this.form.materialImgurl = this.imageUrl;
            if(this.form.materialType == 0 ){
              this.$modal.msgError("物料类型有误");
              return;
            }
            this.saveLoading = true;
            addMaterial(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
              this.imageUrl = "";
            }).finally(() => {
              this.saveLoading = false;
            });
          }
        }

      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      // const ids = row.id || this.ids;
      this.saveLoading = true;
      this.$modal.confirm('是否确认').then(function() {
        return delMaterial(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {}).finally(() => {
        this.saveLoading = false;
      });
    },
    /** 同步按钮操作 */
    handleSync(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      // const ids = row.id || this.ids;
      this.$modal.confirm('是否确认').then(() => {
        this.syncLoading = true;
        return syncMaterial(ids);
      }).then(() => {
        this.$modal.msgSuccess("同步成功");
      }).catch(() => {}).finally(() => {
        this.syncLoading = false;
      });
    },
    /** 删除按钮操作 */
    handleDelete1(row) {
      const ids = [this.currentDataId];
      this.saveLoading = true;
      this.$modal.confirm('是否确认').then(function() {
        return delMaterial(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {}).finally(() => {
        this.saveLoading = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/sys/material/export', {
        ...this.queryParams
      }, `material_${new Date().getTime()}.xlsx`)
    },

    //图片上传前的相关判断
    beforeAvatarUpload(file) {
      const isJPG = file.type === 'image/jpeg' || file.type == 'image/png';
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isJPG) {
        this.$message.error('上传图片只能是 JPG/PNG 格式!');
      }
      if (!isLt5M) {
        this.$message.error('上传图片大小不能超过 5MB!');
      }
      return isJPG && isLt5M;
    },
    //图片预览
    handlePictureCardPreview(file) {
      this.imageUrl = file.url;
      this.dialogVisible = true;
    },
    //图片上传成功后的回调
    handlePictureSuccess(res, file) {
      //设置图片访问路径 （url 后台传过来的的上传地址）
      this.imageUrl =  file.response.data.url;
    },
    removeImg(file,fileList){
      this.imageUrl = '';
    },
    // 文件个数超出
    handleExceed() {
      this.$modal.msgError(`上传链接LOGO图片数量不能超过 ${this.limit} 个!`);
    },


//     // 文件提交处理
//     submitUpload() {
//       this.$refs.upload.submit();
//     },
// // 文件上传中处理
//     handleFileUploadProgress(event, file, fileList) {
//       this.upload.isUploading = true;
//     },
// // 文件上传成功处理
//     handleFileSuccess(response, file, fileList) {
//       this.upload.isUploading = false;
//       this.form.filePath = response.url;
//       this.msgSuccess(response.msg);
//     }



    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "物料数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download("/system/sys/material/importTemplate", {
      }, `Material_${new Date().getTime()}.xlsx`)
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
    }
  }
};
</script>
