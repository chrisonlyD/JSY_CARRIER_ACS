<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="价格类型" prop="priceType" width="200px">
        <el-select
          v-model="queryParams.priceType"
          placeholder="请选择价格类型类型"
          clearable
          @keyup.enter.native="handleQuery"
        >
          <el-option
            v-for="dict in dict.type.tb_price_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="企业/物料" prop="materialCode"label-width="80px" >
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入企业/物料信息"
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
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['system:price:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-edit"-->
<!--          size="mini"-->
<!--          :disabled="single"-->
<!--          @click="handleUpdate"-->
<!--          v-hasPermi="['ccgoy:price:edit']"-->
<!--        >修改</el-button>-->
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:price:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:price:export']"
        >导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
        >导入</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="priceList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" type="index" width="50" />
<!--      <el-table-column label="价格No" align="center" prop="priceCode" />-->
      <el-table-column label="价格类型" align="center" prop="priceType" width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_price_type" :value="scope.row.priceType"/>
        </template>
      </el-table-column>

<!--      <el-table-column label="客户类型" align="center" prop="tbCustomerMaterial.customerType" />-->
      <el-table-column label="企业NO" align="center" prop="tbCustomer.customerCode" width="120px"/>
      <!-- <el-table-column label="企业名称" align="center" prop="tbCustomer.customerName"  width="120px"/> -->
      <el-table-column label="物料NO" align="center" prop="tbCustomerMaterial.materialCode" width="140px"/>
      <el-table-column label="物料名称" align="center" prop="tbMaterial.materialName" min-width="250px"/>
      <el-table-column label="规格型号" align="center" prop="tbMaterial.materialSpecification" width="120"/>
      <el-table-column label="价格定价" align="center" prop="pricePricing" width="80px"/>
      <el-table-column label="税率%" align="center" prop="taxRate" width="60px"/>
      <el-table-column label="版本" align="center" prop="priceVersion" width="60px"/>
      <el-table-column label="有效日期-开始" align="center" prop="expireStart" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.expireStart, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="有效日期-结束" align="center" prop="expireEnd" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.expireEnd, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="签约合同" align="center" prop="contract" width="80px"/>
      <el-table-column label="状态" align="center" prop="status" width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>

    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- -----------------------------添加或修改价格管理对话框 ---------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open" width="70%" append-to-body @close="cancel" :close-on-click-modal ="false"  @submit.native.prevent >


<!--      <el-row>-->
<!--        <el-col :span="24">-->
<!--&lt;!&ndash;                <div slot="footer" class="dialog-footer">&ndash;&gt;-->
<!--          <div style="margin-bottom: 20px; margin-top:-20px" >-->
<!--          <el-button type="primary" @click="submitForm">确 定</el-button>-->
<!--          <el-button @click="cancel">取 消</el-button>-->
<!--                </div>-->
<!--        </el-col>-->
<!--      </el-row>-->

      <el-row>
      <el-col :span="24">
        <el-button  type="primary" icon="el-icon-plus" size="mini" @click="submitForm">确定</el-button>
        <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
        <el-divider style="margin: 0px;"></el-divider>
      </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="企业类型" prop="customerType" >
              <el-select v-model="form.customerType" placeholder="请选择企业类型"  @change="changeSelect"  >
                <el-option
                  v-for="dict in dict.type.busi_customer_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                  @click.native="geCustomerCode"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        <el-col :span="12" >
          <el-form-item label="价格类型" prop="priceType" >
            <el-select v-model="form.priceType" placeholder="请选择价格类型"  >
              <el-option
                v-for="dict in dict.type.tb_price_type"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">

            <el-form-item label="企业名称" prop="customerCode" >
              <el-select v-model="form.customerCode" clearable placeholder="请选择企业" filterable @clear="clearCustomer" >
                <el-option
                  v-for="(item,index) in customerList2"
                  :label="item"
                  :key="item"
                  :value="item"
                  @click.native="handleSelectionChangeMaterialCode(item)"
                ></el-option>
              </el-select>

            </el-form-item>
<!--        <el-form-item label="价格NO" prop="materialCode" >-->
<!--          <el-input v-model="form.priceCode" placeholder="请输入价格NO" style="width: 215px" />-->
<!--        </el-form-item>-->
<!--        <el-form-item label="价格版本" prop="priceVersion" >-->
<!--          <el-input v-model="form.priceVersion" placeholder="请输入价格版本" style="width: 215px" />-->
<!--        </el-form-item>-->
          </el-col>
          <el-col :span="12" >
        <el-form-item label="是否可用">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in dict.type.sys_inspect"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
          </el-col>
        </el-row>
      </el-form>




          <el-form :model="queryMaterialParams"  size="small" :inline="true" v-show="showSearch"  >
            <el-form-item label="物料NO/名称" prop="materialName"  >
              <el-input
                v-model="queryMaterialParams.materialName"
                placeholder="物料NO/名称"
                clearable
                @keyup.enter.native="handleQueryMaterial"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial" height="300">
            <el-table-column type="selection" width="50" align="center"  @selection-change="handMaterial" />
            <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="70px"/>
            <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="80px"/>
            <el-table-column label="价格定价" align="center" key="pricePricing" prop="pricePricing"  :show-overflow-tooltip="true" min-width="40px" >
              <template slot-scope="scope">
                <el-input   v-model="scope.row.pricePricing" type="text" size="small"
                            oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入" required  />
              </template>
            </el-table-column>
            <el-table-column label="税率%" align="center" key="taxRate" prop="taxRate"  :show-overflow-tooltip="true" min-width="40px" >
              <template slot-scope="scope">
                <el-input   v-model="scope.row.taxRate" type="text" size="small"
                            placeholder="请输入" required  />
<!--                            oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" -->
              </template>
            </el-table-column>
            <el-table-column label="合同说明" align="center" key="contract" prop="contract"  :show-overflow-tooltip="true" min-width="50px">
              <template slot-scope="scope">
                <el-input   v-model="scope.row.contract" type="text" size="small"  placeholder="请输入" required  />
              </template>
            </el-table-column>

            <el-table-column label="生效时间" align="center" key="dateRange"  prop="dateRange" :show-overflow-tooltip="true" >
              <template slot-scope="scope">
                <el-date-picker
                  v-model="scope.row.dateRange"
                  style="width: 200px"
                  value-format="yyyy-MM-dd"
                  type="daterange"
                  range-separator="-"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                ></el-date-picker>
              </template>
            </el-table-column>

          </el-table>
          <pagination
            v-show="totalCustomerMaterial>0"
            :total="totalCustomerMaterial"
            :page.sync="queryMaterialParams.pageNum"
            :limit.sync="queryMaterialParams.pageSize"
            @pagination="handleSelectionChangeMaterial"
          />
    </el-dialog>
    <!-- 导入框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
                 :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
                 :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip" hidden>
            <el-checkbox v-model="upload.updateSupport" /> 是否更新已经存在的数据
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
import { listPrice, getPrice, delPrice, addPrice, updatePrice,geCustomerCodeSelect,SelectionChangeMaterial,getCustomerCodeSelect } from "@/api/system/price";
import { getToken } from '@/utils/auth'
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "Price",
  dicts: ['sys_normal_disable','sys_inspect','busi_customer_type','tb_material_type','tb_price_type'],
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      //开始与结束日期的值
      dateRange: [],
      // 总条数
      total: 0,
      totalCustomerMaterial:0,
      // 价格管理表格数据
      priceList: [],

      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      loadingTable:false,
      // 查询参数
      customerList2:[],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        priceType: null,
        materialCode:null,
        expireStart: null,
        expireEnd: null,
      },
      queryMaterialParams:{
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode:null,
        materialName:null,
        customerType: null,
        //开始与结束日期的值
        // dateRange: [],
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
        url: process.env.VUE_APP_BASE_API + "/system/sys/price/importData"
      },
      //物料信息
      materialList:[],
      // 表单参数
      form: {
        multipleSelection:[],
        dateRange:[]
      },
      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        dateRange: [
          {required:true, message:"请选择有效期", validator: this.validatorDate } ],
        // customerType: [
        //   { required: true, message: "企业类型不能为空", trigger: "blur" }
        // ],
        // customerCode: [
        //   { required: true, message: "企业名称不能为空", trigger: "blur" }
        // ],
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
    /** 查询价格管理列表 */
    getList() {
      this.loading = true;
      listPrice(this.queryParams).then(response => {
        this.priceList = response.rows;
        for(let a=0;a<this.priceList.length;a++){
            this.priceList[a].tbCustomer.customerCode="("+this.priceList[a].tbCustomer.customerCode+")"+this.priceList[a].tbCustomer.customerName;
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
      this.reset();
      this.form.customerCode = '';
      this.materialList = [];
      this.customerList2 = [];
      this.totalCustomerMaterial = 0;
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        priceCode: null,
        priceType: null,
        customerCode: null,
        customerType:null,
        materialCode: null,
        customerMaterialId: null,
        contract: null,
        pricePricing: null,
        taxRate: null,
        priceVersion: 1,
        expireStart: null,
        expireEnd: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[],
        //开始与结束日期的值
        dateRange: [],
      };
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
    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.queryMaterialParams.materialName = "";
      this.handleQueryMaterial();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    //多选框状态改变
    handMaterial(val) {
      this.form.multipleSelection = val;
    },
    /** 新增按钮操作 */
    handleAdd() {
      //开始与结束日期的值
      dateRange: [],
      this.reset();
      this.open = true;
      this.title = "添加价格管理";
    },
    /** 验证表格数据完整性 */
    validateTableData(){

      if(!this.form.customerType) {
        this.$modal.msgError("请选择企业类型");
        return false;
      }else if(!this.form.customerCode) {
        this.$modal.msgError("请选择企业名称");
        return false;
      }
      else if(!this.form.priceType) {
        this.$modal.msgError("请选择价格类型");
        return false;
      }
      else if(this.form.multipleSelection.length == 0){
        this.$modal.msgError("需要勾选物料数据");
        return false;
      }
      else{

        for(var i=0; i<this.form.multipleSelection.length;  i++){
          if(typeof(this.form.multipleSelection[i].pricePricing) == 'undefined'){
            this.$modal.msgError("有勾选的物料数据的价格定价为空");
            return false;
          }
          if(typeof(this.form.multipleSelection[i].taxRate) == 'undefined'){
            this.$modal.msgError("有勾选的物料数据的税率为空");
            return false;
          }
          if(typeof(this.form.multipleSelection[i].dateRange) == 'undefined'){
            this.$modal.msgError("请选择生效时间");
            return false;
          }
        }
      }
      return true;
    },

    /** 提交按钮 */
    submitForm() {
      if(!this.validateTableData()){
        return;
      }
      let index= null;
      for(var i=0;i<this.form.customerCode.length;i++){
        if(this.form.customerCode[i]==')'){
          index=i;
        }
      }
      this.form.customerCode= this.form.customerCode.slice(1,index)
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.form.expireStart = this.dateRange[0];
          this.form.expireEnd = this.dateRange[1];
          addPrice(this.form).then(response => {
            this.$modal.msgSuccess("新增成功");
            this.open = false;
            this.customerCode = '';
            this.materialList = [];
            this.totalCustomerMaterial = 0;
            this.getList();
          });
        }
      });
    },

    /** 删除按钮操作 */
    handleDelete(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确定删除本条记录？').then(function() {
        return delPrice(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/sys/price/export', {
        ...this.queryParams
      }, `price_${new Date().getTime()}.xlsx`)
    },

    /** 查询企业No下拉拉列表*/
    geCustomerCode() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerCodeSelect(this.form).then(response => {
        this.customerList2=[];
        for(let i = 0; i<response.data.length; i++){
          this.customerList2.push("("+ response.data[i].customerCode+")" +response.data[i].customerName )   ;
        }
      });
    },
    clearCustomer(){
      this.form.customerId = null;
      this.form.customerCode = null;
    },
    // 清空customerCode内容
    changeSelect() {
      this.form.customerCode = '';
      this.materialList = [];
      this.totalCustomerMaterial=0;
    },

    //通过customerCode查询表格数据
    handleSelectionChangeMaterialCode(item){
      this.form.customerId = item.id;
      this.handleSelectionChangeMaterial();
    },
    // 查询新增表格中的数据
    handleSelectionChangeMaterial(){
      this.loadingTable = true;
      this.queryMaterialParams.customerType = this.form.customerType;
      let index= null;
        for(var i=0;i<this.form.customerCode.length;i++){
          if(this.form.customerCode[i]==')'){
            index=i;
          }
        }
        this.queryMaterialParams.customerCode= this.form.customerCode.slice(1,index)
        SelectionChangeMaterial(this.queryMaterialParams).then(response => {
          this.materialList= response.rows;
          this.totalCustomerMaterial = response.total;
          this.loadingTable = false;
        });


    },
    //新增表格搜索
    handleQueryMaterial() {
      if(this.form.customerType != null & this.form.customerCode !=null){
        this.queryMaterialParams.pageNum = 1;
        this.handleSelectionChangeMaterial();
      }else{
        this.$modal.msgError("企业类型或企业名称不能为空");
      }
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "客户数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download("/system/sys/price/importTemplate", {
      }, `Price_${new Date().getTime()}.xlsx`)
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
  }
};
</script>
